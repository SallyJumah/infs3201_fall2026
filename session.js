import crypto from "crypto"
import * as persistence from "./Persistence.js"

const SESSION_DURATION = 10 * 60 * 1000

export async function startSession(data) {
    const sessionId = crypto.randomUUID()
    const expiry = new Date(Date.now() + SESSION_DURATION)

    await persistence.createSession(sessionId, expiry, data)

    return {
        sessionId,
        expiry
    }
}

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

export async function getSessionRole(sessionId) {
    const sessionData = await getSessionData(sessionId)

    if (!sessionData) {
        return null
    }

    return sessionData.role
}

export async function endLoginSession(sessionId) {
    if (!sessionId) {
        return
    }

    await persistence.deleteSession(sessionId)
}