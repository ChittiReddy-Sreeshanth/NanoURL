const ShortURL = require('../models/url')
const { connectRedis, jobQueue } = require('../helpers/redis')
const { range, hashGenerator, getTokenRange, removeToken } = require('../helpers/zookeeper')
const https = require('https');

const fetchMetadata = (url, redirects = 0) => {
    return new Promise((resolve) => {
        if (redirects > 3) {
            return resolve({ title: 'Untitled Page', description: 'No description available' });
        }
        
        const timeout = setTimeout(() => {
            resolve({ title: 'Untitled Page', description: 'No description available' });
        }, 5000);

        try {
            const protocol = url.startsWith('https') ? require('https') : require('http');
            const req = protocol.get(url, (res) => {
                if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                    clearTimeout(timeout);
                    req.destroy();
                    const newUrl = res.headers.location.startsWith('http') ? res.headers.location : new URL(res.headers.location, url).href;
                    return resolve(fetchMetadata(newUrl, redirects + 1));
                }

                let data = '';
                res.on('data', (chunk) => { 
                    data += chunk; 
                    if (data.length > 150000) { 
                        req.destroy(); 
                    }
                });
                
                const processData = () => {
                    clearTimeout(timeout);
                    const titleMatch = data.match(/<title[^>]*>(.*?)<\/title>/is);
                    const descMatch = data.match(/<meta[^>]*name=["']?description["']?[^>]*content=["']([^"']*)["']/is) || 
                                      data.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']?description["']?/is) ||
                                      data.match(/<meta[^>]*property=["']?og:description["']?[^>]*content=["']([^"']*)["']/is);
                    
                    resolve({
                        title: titleMatch ? titleMatch[1].trim() : 'Untitled Page',
                        description: descMatch ? descMatch[1].trim() : 'No description available'
                    });
                };

                res.on('end', processData);
                res.on('close', processData);
            });
            
            req.on('error', (err) => {
                clearTimeout(timeout);
                resolve({ title: 'Untitled Page', description: 'No description available' });
            });
        } catch (e) {
            clearTimeout(timeout);
            resolve({ title: 'Untitled Page', description: 'No description available' });
        }
    });
};

let urlPost = async (req, res) => {
    if (range.curr < range.end - 1 && range.curr != 0) {
        range.curr++
    } else {
        await getTokenRange()
        range.curr++
    }

    let redisClient = await connectRedis()
    const cacheKey = req.body.OriginalUrl + '|' + (req.body.Password || '');

    redisClient.get(cacheKey, async (err, response) => {
        if (err) {
            console.log(err)
        } else if (response) {
            try {
                res.json(JSON.parse(response))
            } catch (e) {
                // Fallback if old cache format (just string hash)
                res.json({ Hash: response, OriginalUrl: req.body.OriginalUrl })
            }
        } else {
            ShortURL.findOne({ OriginalUrl: req.body.OriginalUrl, Password: req.body.Password || null }, async (err, url) => {
                if (err) {
                    console.log(err)
                }
                else if (url) {
                    res.json(url)
                    redisClient.setex(cacheKey, 600, JSON.stringify(url))
                } else {
                    const metadata = await fetchMetadata(req.body.OriginalUrl);
                    ShortURL.create({
                        Hash: hashGenerator(range.curr - 1),
                        OriginalUrl: req.body.OriginalUrl,
                        Visits: 0,
                        Clicks: [],
                        CreatedAt: new Date(),
                        ExpiresAt: new Date(new Date().getTime() + (365 * 24 * 60 * 60 * 1000)),
                        Password: req.body.Password || null,
                        Title: metadata.title,
                        Description: metadata.description
                    }, (err, url) => {
                        if (err) {
                            console.log(err)
                            // If it's a duplicate key error, we probably need to bump our hash counter
                            if (err.code === 11000) {
                                return res.status(500).json({ error: "Hash collision detected. Please try shortening again." });
                            }
                            return res.status(500).json({ error: "Database error" });
                        }
                        res.json(url)
                        redisClient.setex(cacheKey, 600, JSON.stringify(url))
                    })
                }
            })
        }
    })
}

let urlGet = async (req, res) => {
    try {
        const url = await ShortURL.findOne({ Hash: req.params.identifier });
        if (url) {
            // Feature: Password Protection
            if (url.Password && req.query.p !== url.Password) {
                const host = req.get('host').split(':')[0];
                return res.redirect(`http://${host}:3000/unlock/${req.params.identifier}`);
            }

            // Live update analytics
            await ShortURL.updateOne(
                { Hash: url.Hash }, 
                { $inc: { Visits: 1 }, $push: { Clicks: new Date() } }
            ).catch(err => console.log("Stats update error:", err))

            res.redirect(url.OriginalUrl)
        } else {
            res.status(404).send('URL not found')
        }
    } catch (err) {
        console.log(err)
        res.status(500).send('Server Error')
    }
}

let tokenDelete = async (req, res) => {
    removeToken()
}

let urlStats = async (req, res) => {
    try {
        const url = await ShortURL.findOne({ Hash: req.params.identifier });
        if (url) {
            res.json({
                Hash: url.Hash,
                OriginalUrl: url.OriginalUrl,
                Visits: url.Visits,
                Clicks: url.Clicks,
                CreatedAt: url.CreatedAt
            })
        } else {
            res.status(404).send('URL not found')
        }
    } catch (err) {
        console.log(err)
        res.status(500).send('Server Error')
    }
}

let urlDelete = async (req, res) => {
    try {
        const url = await ShortURL.findOneAndDelete({ Hash: req.params.identifier });
        if (url) {
            res.json({ success: true, message: 'URL deleted successfully' })
        } else {
            res.status(404).send('URL not found')
        }
    } catch (err) {
        console.log(err)
        res.status(500).send('Server Error')
    }
}

let verifyPassword = async (req, res) => {
    try {
        const url = await ShortURL.findOne({ Hash: req.body.identifier });
        if (url) {
            if (url.Password === req.body.password) {
                // Record click on successful password unlock
                await ShortURL.updateOne(
                    { Hash: url.Hash },
                    { $inc: { Visits: 1 }, $push: { Clicks: new Date() } }
                ).catch(err => console.error("Stats update error:", err));
                
                res.json({ success: true, originalUrl: url.OriginalUrl })
            } else {
                res.status(401).json({ success: false, message: 'Incorrect password' })
            }
        } else {
            res.status(404).send('URL not found')
        }
    } catch (err) {
        console.log(err)
        res.status(500).send('Server Error')
    }
}

module.exports = { urlPost, urlGet, tokenDelete, urlStats, urlDelete, verifyPassword }