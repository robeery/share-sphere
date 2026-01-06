package com.paw.sharesphere.service;

import com.paw.sharesphere.dto.FolderDto;
import com.paw.sharesphere.dto.FolderResponseDto;

import java.util.List;

public interface FolderService {

    FolderResponseDto createFolder(Long sphereId, FolderDto dto, String creatorEmail);

    List<FolderResponseDto> getFolders(Long sphereId, Long parentId);

    void deleteFolder(Long sphereId, Long folderId, String requesterEmail);

}
