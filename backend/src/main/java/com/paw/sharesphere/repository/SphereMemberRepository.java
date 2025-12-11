package com.paw.sharesphere.repository;

import com.paw.sharesphere.model.SphereMember;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SphereMemberRepository extends JpaRepository<SphereMember, Long> {
}