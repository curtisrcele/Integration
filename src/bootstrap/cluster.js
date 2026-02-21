import cluster from "node:cluster";
import os from "node:os";

export const startCluster = async ({ workers, startWorker, logger }) => {
  const cpuCount = os.cpus().length;
  const desired = workers && workers > 0 ? workers : cpuCount;

  if (cluster.isPrimary) {
    logger.info(
      { eventType: "job", op: "cluster", outcome: "primary_start", desiredWorkers: desired },
      "starting cluster primary"
    );
    logger.info(
      { eventType: "job", op: "cluster", outcome: "master_listening", pid: process.pid },
      "master listening"
    );
    console.info(
      `${process.env.SERVICE_NAME} service on primary process with pid ${process.pid} and ${desired} workers with ${cpuCount} CPUs on http://localhost:${process.env.PORT} is running.`
    );
    console.info(
      `swagger ui is running on http://localhost:${process.env.PORT}${process.env.DOCS_ROUTE_PREFIX}`
    );
    for (let i = 0; i < desired; i += 1) {
      cluster.fork();
    }
    cluster.on("exit", (worker, code, signal) => {
      logger.warn(
        { eventType: "job", op: "cluster", outcome: "worker_exit", pid: worker.process.pid, code, signal },
        "worker exited"
      );
      cluster.fork();
    });
  } else {
    console.info(`Worker with ID [${cluster.worker.id}] and PID [${process.pid}] is running.`);
    await startWorker();
  }
};
