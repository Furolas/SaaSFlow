package com.saasflow.security;

import java.util.UUID;

public record Actor(UUID userId, UUID companyId, long version) {}
