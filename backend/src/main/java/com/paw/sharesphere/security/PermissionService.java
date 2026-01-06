package com.paw.sharesphere.security;

public interface PermissionService {

    boolean canInvite(Long sphereId, String inviterEmail);

    boolean canUpdateSphere(Long sphereId, String userEmail);

    boolean isOwner(Long sphereId, String userEmail);

    boolean canRemoveMember(Long sphereId, String requesterEmail);

    boolean canCreateContent(Long sphereId, String userEmail);

    boolean canDeleteContent(Long sphereId, String userEmail);

    boolean isMember(Long sphereId, String userEmail);

}
