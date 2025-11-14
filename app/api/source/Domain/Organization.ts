import { Effect, pipe, Schema } from "effect";

import * as SharedSchema from "../Shared/Schema.js";

export const Id = pipe(SharedSchema.Id, Schema.brand("Organization/Id"));

export class Organization extends Schema.Class<Organization>("Organization")({
  id: Id,
}) {}

export namespace Event {
  export class EventCreated extends Schema.TaggedClass<EventCreated>(
    "EventCreated"
  )("EventCreated", {
    id: Id,
  }) {}

  export type All = Schema.Schema.Type<typeof All>;

  export const All = Schema.Union(EventCreated);
}

export namespace Command {
  export class CreateEvent extends Schema.TaggedRequest<CreateEvent>()(
    "CreateEvent",
    {
      payload: {
        id: Id,
      },
      success: Event.EventCreated,
      failure: Schema.Never,
    }
  ) {}

  export type All = Schema.Schema.Type<typeof All>;

  export const All = Schema.Union(CreateEvent);
}

export const creatEvent = Effect.fnUntraced(function* (
  command: Command.CreateEvent
) {
  return new Event.EventCreated(command);
});
