package com.destimatch.tags.service;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PublicTagAvailabilityTest {
    @Test void mountainIsNotSelectableRegardlessOfCaseOrWhitespace() {
        assertFalse(PublicTagAvailability.isSelectable("montagne"));
        assertFalse(PublicTagAvailability.isSelectable(" Montagne "));
    }

    @Test void unrelatedTagsRemainSelectable() {
        assertTrue(PublicTagAvailability.isSelectable("nature-faune"));
        assertTrue(PublicTagAvailability.isSelectable("randonnee"));
        assertTrue(PublicTagAvailability.isSelectable("mountain"));
        assertTrue(PublicTagAvailability.isSelectable(null));
    }
}
