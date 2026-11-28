import crypto from "crypto"
import * as persistence from "./Persistence.js"

const SESSION_DURATION = 10 * 60 * 1000

/**
 * Creates a new login session.
 * @param {Object} data The session data, including user email and role.
 * @returns {Promise<Object>} The session ID and expiry date.
 */
export async function startSession(data) {
    const sessionId = crypto.randomUUID()
    const expiry = new Date(Date.now() + SESSION_DURATION)

    await persistence.createSession(sessionId, expiry, data)

    return {
        sessionId,
        expiry
    }
}

/**
 * Retrieves session data using a session ID.
 * @param {string} sessionId The session ID.
 * @returns {Promise<Object|null>} The session data or null if the session is invalid or expired.
 */

export async function getSessionData(sessionId) {
    if (!sessionId) {
        return null
    }

    const session = await persistence.findSession(sessionId)

    if (!session) {
        return null
    }

    if (session.expiry <= new Date()) {
        await persistence.deleteSession(sessionId)
        return null
    }

    return session.data
}

/**
 * Extends the expiry time of an existing session.
 * @param {string} sessionId The session ID.
 * @returns {Promise<Date|null>} The new expiry date or null if the session cannot be updated.
 */
export async function refreshSession(sessionId) {
    if (!sessionId) {
        return null
    }

    const expiry = new Date(Date.now() + SESSION_DURATION)
    const updated = await persistence.updateSessionExpiry(sessionId, expiry)

    if (!updated) {
        return null
    }

    return expiry
}

/**
 * Gets the role associated with a login session.
 * @param {string} sessionId The session ID.
 * @returns {Promise<string|null>} The user's role or null if the session is invalid.
 */
export async function getSessionRole(sessionId) {
    const sessionData = await getSessionData(sessionId)

    if (!sessionData) {
        return null
    }

    return sessionData.role
}

/**
 * Ends a login session and removes it from persistence.
 * @param {string} sessionId The session ID.
 * @returns {Promise<void>} 
 */
export async function endLoginSession(sessionId) {
    if (!sessionId) {
        return
    }

    await persistence.deleteSession(sessionId)
}