package com.paw.sharesphere.model.enums;

public enum ActivityType {
    // Sphere activities
    SPHERE_CREATED,
    SPHERE_UPDATED,
    SPHERE_DELETED,

    // Member activities
    MEMBER_ADDED,
    MEMBER_REMOVED,
    MEMBER_ROLE_CHANGED,
    MEMBER_JOINED,
    MEMBER_LEFT,

    // Document activities
    DOCUMENT_UPLOADED,
    DOCUMENT_DOWNLOADED,
    DOCUMENT_DELETED,
    DOCUMENT_RENAMED,
    DOCUMENT_MOVED,

    // Folder activities
    FOLDER_CREATED,
    FOLDER_DELETED,
    FOLDER_RENAMED,
    FOLDER_MOVED,

    // Invitation activities
    INVITATION_SENT,
    INVITATION_ACCEPTED,
    INVITATION_REJECTED
}

