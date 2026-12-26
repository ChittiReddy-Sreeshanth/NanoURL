import axios from 'axios'

let api = axios.create({
    baseURL: `http://${window.location.hostname}:4000`
})

export const postURL = (input, password) => api.post('/url', { OriginalUrl: input, Password: password })
export const getStats = (identifier) => api.get(`/stats/${identifier}`)
export const deleteURL = (identifier) => api.delete(`/url/${identifier}`)
export const verifyPassword = (identifier, password) => api.post('/verify-password', { identifier, password })

let apis = { postURL, getStats, deleteURL, verifyPassword }

export default apis