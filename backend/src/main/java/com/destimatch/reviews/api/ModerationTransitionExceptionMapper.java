package com.destimatch.reviews.api;

import com.destimatch.reviews.service.ModerationTransitionException;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.ext.ExceptionMapper;
import jakarta.ws.rs.ext.Provider;
import java.util.Map;

@Provider
public class ModerationTransitionExceptionMapper
        implements ExceptionMapper<ModerationTransitionException> {

    @Override
    public Response toResponse(ModerationTransitionException e) {
        return Response.status(409)
                .entity(Map.of(
                        "error", "moderation_transition_invalid",
                        "from", e.from.dbValue(),
                        "to", e.to.dbValue(),
                        "message", e.getMessage()
                ))
                .build();
    }
}
