const mongoose = require('mongoose')

const URL = mongoose.Schema({
    Hash: {
        type: String,
        required: true,
        unique: true
    },
    OriginalUrl: {
        type: String,
        required: true
    },
    Visits: {
        type: Number,
        default: 0
    },
    Clicks: [Date],
    Password: {
        type: String,
        default: null
    },
    Title: {
        type: String,
        default: 'Untitled Page'
    },
    Description: {
        type: String,
        default: 'No description available'
    },
    CreatedAt: {
        type: Date,
        default: Date.now
    },
    ExpiresAt: Date
})

module.exports = mongoose.model('URL', URL)