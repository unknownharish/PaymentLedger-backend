import express from "express";
import type { Application, Request, Response } from "express";
import cors from "cors";
import routes from "./routes/index.js";
import globalErrorHandler from "./middleware/errorHandlerMiddleware.js";
import Env from "./env.js";
import serverAdapter from "./config/bullboard.js";

export const createApp = (): Application => {
  const app = express();

  // A custom middleware to make the raw body available
  app.use(
    express.json({
      verify: (req, res, buf) => {
        (req as any).rawBody = buf.toString("utf8");
      },
    }),
  );

  app.use(express.urlencoded({ extended: true }));
  app.use(cors());
  app.use(express.static("public"));

  app.get("/", (req: Request, res: Response) => {
    res.send("It's Working....🚀🚀🚀");
  });

  // **** Routes ****
  app.use("/api", routes);
  app.use(`/admin/queues/${Env.BULL_BOARD_ID}`, serverAdapter.getRouter());

  app.use(globalErrorHandler);

  // **** 404 Handler ****
  app.use((req: Request, res: Response): void => {
    res.status(404).json({
      success: false,
      message: "Route not found",
    });
  });

  return app;
};

const app = createApp();
const server = app.listen(Env.PORT, () => {
  console.log(`Server is running on http://localhost:${Env.PORT}`);
});

server.timeout = 1000 * 60 * 4; // 4 minutes
