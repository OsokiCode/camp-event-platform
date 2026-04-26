package com.kamp.kamp.repository;

import com.kamp.kamp.model.Camp;
import com.kamp.kamp.model.CampStatus;
import com.kamp.kamp.model.User;
import com.kamp.kamp.model.JoinRequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CampRepository extends JpaRepository<Camp, Long> {
    List<Camp> findByCreatedBy(User createdBy);

    @Query("""
   SELECT jr.camp
   FROM JoinRequest jr
   WHERE jr.user.id = :userId
     AND jr.status = :status
""")
    List<Camp> findJoinedCampsByUserId(@Param("userId") Long userId,
                                       @Param("status") JoinRequestStatus status);

    List<Camp> findByStatus(CampStatus status);

}