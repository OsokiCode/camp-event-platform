package com.kamp.kamp.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import org.hibernate.annotations.CreationTimestamp;


@Entity
@Table(
        name = "join_requests",
        uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "camp_id"})
)
@Data
@NoArgsConstructor
@AllArgsConstructor
public class JoinRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String message;

    @JsonIgnoreProperties({"password"})
    @ManyToOne(fetch = FetchType.EAGER)
    private User user;

    @JsonIgnoreProperties({"createdBy", "requiredItemsJson", "rules"})
    @ManyToOne(fetch = FetchType.EAGER)
    private Camp camp;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "request_items", joinColumns = @JoinColumn(name = "join_request_id"))
    @Column(name = "item_name")
    private java.util.List<String> itemsProvided;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private JoinRequestStatus status = JoinRequestStatus.PENDING;

    @Column(name = "join_start_date")
    private LocalDate joinStartDate;

    @Column(name = "join_end_date")
    private LocalDate joinEndDate;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
