import {
  HttpRouter,
  HttpServer,
  HttpServerRequest,
  HttpServerResponse,
} from "@effect/platform";
import { Effect, Schema, pipe } from "effect";

const router = pipe(
  HttpRouter.empty,
  HttpRouter.post(
    "/upload",
    Effect.gen(function* () {
      /* const request = yield* HttpServerRequest.HttpServerRequest;

      const file = yield* pipe(
        request.multipartStream,
        Stream.filter(Multipart.isField),
        Stream.runHead,
        Effect.flatten,
        Multipart.withMaxFileSize(Option.some(FileSystem.MiB(128)))
      ); */

      console.log("Before");

      const payload = yield* pipe(
        HttpServerRequest.schemaBodyMultipart(
          Schema.Struct({
            source: Schema.Literal("file"),
            name: Schema.NonEmptyString,
          })
        ),
        Effect.catchAllCause(Effect.logFatal)
      );

      console.log("After");

      return yield* HttpServerResponse.empty();
    })
  )
);

export class Router {
  static readonly Default = HttpServer.serve(router);
}
