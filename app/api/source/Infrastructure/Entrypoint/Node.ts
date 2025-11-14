import { serve } from "srvx/node";
import { Effect, Layer, Logger, LogLevel, pipe } from "effect";
import { NodeHttpServer, NodeRuntime } from "@effect/platform-node";
import { HttpApp, HttpMiddleware, HttpServer } from "@effect/platform";

import { Router } from "../HttpRouter.js";

NodeRuntime.runMain(
  Layer.launch(
    pipe(
      Router.Default,
      Layer.provide(
        Layer.scoped(
          HttpServer.HttpServer,
          Effect.gen(function* () {
            const runtime = yield* Effect.runtime();

            // TODO: use `Config`
            const allowedOriginList = ["http://localhost"];

            const webHandler = HttpApp.toWebHandlerRuntime(runtime);

            return HttpServer.make({
              address: {
                _tag: "TcpAddress",
                hostname: "0.0.0.0",
                port: 8080,
              },
              serve: Effect.fnUntraced(function* (app) {
                const onRequest = webHandler(
                  app,
                  HttpMiddleware.cors({
                    allowedOrigins: allowedOriginList,
                    allowedMethods: ["OPTIONS", "GET", "POST"],
                  })
                );

                const server = serve({
                  port: 8080,
                  hostname: "0.0.0.0",
                  silent: true,
                  manual: true,
                  fetch: onRequest,
                });

                return yield* Effect.acquireRelease(
                  pipe(
                    Effect.sync(() => server.serve()),
                    Effect.zipRight(Effect.promise(() => server.ready()))
                  ),
                  (server) => Effect.promise(() => server.close())
                );
              }),
            });
          })
        )
      ),
      Layer.provide(NodeHttpServer.layerContext),
      Layer.provide(Logger.minimumLogLevel(LogLevel.Debug))
    )
  ),
  {
    disablePrettyLogger: true,
  }
);
