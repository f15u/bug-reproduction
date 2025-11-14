import { Context, Effect, Schema } from "effect";

import * as Organization from "../Domain/Organization.js";

export type All = Organization.Event.All;

export const All = Schema.Union(Organization.Event.All);

// TODO(f15u): Consider a TQueue
export class EventStore extends Context.Tag("Application/EventStore")<
  EventStore,
  {
    offer: <A extends All>(message: A) => Effect.Effect<void>;
  }
>() {}
