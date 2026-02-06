import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Spinner, Text } from '@fluentui/react-components';
import api from '../../api/axios';

const RepoRedirect = () => {
    const { id: projectId } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        const findDefaultRepo = async () => {
            try {
                const res = await api.get(`/projects/${projectId}/repos`);
                if (res.data && res.data.length > 0) {
                    // 1. Found repos? Go to the first one (Default)
                    navigate(`/projects/${projectId}/repos/${res.data[0].id}`, { replace: true });
                } else {
                    // 2. No repos? Go to settings to add one, or show empty state
                    // For now, let's redirect to Project Board and alert user
                    alert("No repositories found. Please link a repository in Project Settings.");
                    navigate(`/projects/${projectId}`, { replace: true });
                }
            } catch (err) {
                console.error("Failed to fetch repos", err);
                navigate(`/projects/${projectId}`, { replace: true });
            }
        };

        if (projectId) {
            findDefaultRepo();
        }
    }, [projectId, navigate]);

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
            <Spinner label="Finding repositories..." />
        </div>
    );
};

export default RepoRedirect;