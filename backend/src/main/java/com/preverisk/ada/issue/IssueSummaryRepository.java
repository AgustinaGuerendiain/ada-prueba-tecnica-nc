package com.preverisk.ada.issue;

import jakarta.persistence.EntityManager;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Predicate;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;

@Repository
public class IssueSummaryRepository {

    private final EntityManager entityManager;

    public IssueSummaryRepository(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    public IssueSummaryResponse summarize(IssueFilter filter) {
        var cb = entityManager.getCriteriaBuilder();
        var query = cb.createQuery(IssueSummaryResponse.class);
        var root = query.from(Issue.class);

        // Reutiliza las condiciones de los filtros que ya existen
        var predicate = IssueSpecifications
                .fromFilter(filter)
                .toPredicate(root, query, cb);

        var isOpen = cb.equal(
                root.get("estado"), IssueStatus.OPEN
        );

        var isInProgress = cb.equal(
                root.get("estado"), IssueStatus.IN_PROGRESS
        );

        var isClosed = cb.equal(
                root.get("estado"), IssueStatus.CLOSED
        );

        var isOverdue = cb.and(
                cb.not(isClosed),
                cb.lessThan(
                        root.<LocalDate>get("dueDate"),
                        LocalDate.now()
                )
        );

        var isCritical = cb.equal(
                root.get("prioridad"), IssuePriority.CRITICAL
        );

        // Calcula los indicadores en la base de datos
        query.select(cb.construct(
                IssueSummaryResponse.class,
                cb.count(root),
                countWhen(cb, isOpen),
                countWhen(cb, isInProgress),
                countWhen(cb, isClosed),
                countWhen(cb, isOverdue),
                countWhen(cb, isCritical)
        ));

        query.where(predicate);

        return entityManager
                .createQuery(query)
                .getSingleResult();
    }

    // Cuenta las filas que cumplen una condición
    private Expression<Long> countWhen(
            CriteriaBuilder cb,
            Predicate condition
    ) {
        return cb.coalesce(
                cb.sum(
                        cb.<Long>selectCase()
                                .when(condition, 1L)
                                .otherwise(0L)
                ),
                0L
        );
    }
}