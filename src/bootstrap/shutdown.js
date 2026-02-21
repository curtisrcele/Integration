export const createShutdown = ({ logger }) => {
  let shuttingDown = false;

  /** @param {() => Promise<void>} fn */
  const register = (fn) => {
    const handler = async (signal) => {
      if (shuttingDown) return;
      shuttingDown = true;
      logger.warn(
        { eventType: "job", op: "shutdown", outcome: "start", signal },
        "shutdown starting"
      );
      try {
        await fn();
        logger.warn(
          { eventType: "job", op: "shutdown", outcome: "complete", signal },
          "shutdown complete"
        );
      } catch (e) {
        logger.error({ eventType: "error", op: "shutdown", errCode: e?.code }, "shutdown failed");
      } finally {
        process.exit(0);
      }
    };

    process.on("SIGINT", handler);
    process.on("SIGTERM", handler);
  };

  return { register };
};
