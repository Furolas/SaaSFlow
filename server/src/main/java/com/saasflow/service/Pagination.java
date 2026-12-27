package com.saasflow.service;

import com.saasflow.dto.CrmDtos.ListPage;
import com.saasflow.exception.ApiFailure;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

final class Pagination {
    private Pagination() {}

    static Pageable request(int page, int size) {
        if (page < 0 || size < 1 || size > 100 || (long) page * size > Integer.MAX_VALUE) {
            throw ApiFailure.invalid();
        }
        return PageRequest.of(page, size, Sort.by(Sort.Order.desc("createdAt"), Sort.Order.asc("id")));
    }

    static <T> ListPage<T> from(Page<T> page) {
        return new ListPage<>(page.getContent(), page.getNumber(), page.getSize(),
                page.getTotalElements(), page.getTotalPages());
    }
}
