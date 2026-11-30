package com.preverisk.ada.issue;

import com.preverisk.ada.common.PageResponse;
import com.preverisk.ada.common.ResourceNotFoundException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

/**
 * API de no conformidades.
 */
@RestController
@RequestMapping("/api/issues")
@Tag(name = "Issues")
public class IssueController {

    private final IssueRepository issueRepository;
    private final IssueSummaryRepository issueSummaryRepository;

    public IssueController(
            IssueRepository issueRepository,
            IssueSummaryRepository issueSummaryRepository
    ) {
        this.issueRepository = issueRepository;
        this.issueSummaryRepository = issueSummaryRepository;
    }

    @GetMapping
    @Transactional(readOnly = true)
    @Operation(summary = "Listado paginado de NC")
    public PageResponse<IssueListResponse> list(
            @RequestParam(required = false) IssueStatus status,
            @RequestParam(required = false) IssuePriority priority,
            @RequestParam(required = false) Long hotelId,
            @RequestParam(required = false) IssueSection section,
            @RequestParam(required = false) Boolean overdue,
            @RequestParam(required = false) LocalDate from,
            @RequestParam(required = false) LocalDate to,
            @RequestParam(required = false) String q,
            @PageableDefault(
                    size = 20,
                    sort = "openedAt",
                    direction = Sort.Direction.DESC
            ) Pageable pageable
    ) {
        var filter = new IssueFilter(
                status, priority, hotelId, section,
                overdue, from, to, q
        );

        IssueSort.validate(pageable.getSort());

        var spec = IssueSpecifications
                .fromFilter(filter)
                .and(IssueSpecifications.sorted(pageable.getSort()));

        var paging = PageRequest.of(
                pageable.getPageNumber(),
                pageable.getPageSize()
        );

        var page = issueRepository.findAll(spec, paging);

        LocalDate today = LocalDate.now();

        return PageResponse.from(
                page.map(issue -> IssueListResponse.from(issue, today))
        );
    }

    @GetMapping("/summary")
    @Transactional(readOnly = true)
    @Operation(
            summary = "Indicadores del cuadro de mando",
            description = "Devuelve los indicadores agregados en base de datos "
                    + "según el hotel, la sección y el período de apertura."
    )
    public IssueSummaryResponse summary(
            @RequestParam(required = false) Long hotelId,
            @RequestParam(required = false) IssueSection section,
            @RequestParam(required = false) LocalDate from,
            @RequestParam(required = false) LocalDate to
    ) {
        var filter = new IssueFilter(
                null,
                null,
                hotelId,
                section,
                null,
                from,
                to,
                null
        );

        return issueSummaryRepository.summarize(filter);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Detalle de una NC, incluyendo historial de estados")
    public IssueDetailResponse get(@PathVariable Long id) {
        Issue issue = issueRepository.findDetailedById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("No existe la NC " + id)
                );

        return IssueDetailResponse.from(issue, LocalDate.now());
    }
}