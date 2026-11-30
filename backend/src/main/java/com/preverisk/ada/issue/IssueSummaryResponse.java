package com.preverisk.ada.issue;

public record IssueSummaryResponse(
        long total,
        long open,
        long inProgress,
        long closed,
        long overdue,
        long critical
) {
}