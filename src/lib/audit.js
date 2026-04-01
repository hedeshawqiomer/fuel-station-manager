import { prisma } from './prisma';

/**
 * Logs a business action to the AuditLog table.
 * 
 * @param {string} businessId - The ID of the business performing the action.
 * @param {string} userId - The ID of the user performing the action.
 * @param {string} action - The action name (e.g., "DELETE_TRANSACTION").
 * @param {string} entityType - The type of entity (e.g., "Transaction").
 * @param {string} entityId - The ID of the primary entity.
 * @param {object} details - Any additional JSON metadata (old/new values).
 * @param {string} ipAddress - The client's IP address if available.
 */
export async function logAction({
  businessId,
  userId,
  action,
  entityType,
  entityId,
  details = null,
  ipAddress = null
}) {
  try {
    const log = await prisma.auditLog.create({
      data: {
        businessId,
        userId,
        action,
        entityType,
        entityId,
        details: details ? JSON.stringify(details) : null,
        ipAddress
      }
    });
    return log;
  } catch (error) {
    console.error("Audit log failure:", error);
    // Be silent in the app but log to console so the primary action isn't blocked by audit failure
    return null;
  }
}
