import React from "react";
import ProjectManagementList from "../features/projects/components/ProjectManagementList";

export default function ProjectManagementPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Project Management</h1>

      <ProjectManagementList />
    </div>
  );
}
