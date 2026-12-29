import { Project } from "../../types/Project";
import { Tag } from "../ui/Tag";
import { PinContainer } from "../ui/aceternity/PinContainer";
import { ImagePlaceholder, ProjectImage } from "./ProjectImage";

type ProjectCardProps = {
    project: Project;
    onOpen: (project: Project, trigger: HTMLButtonElement) => void;
};

// Fixed sizes: the pin centres an absolutely positioned card inside its container
const CONTENT_WIDTH = "w-[min(18.5rem,calc(100vw-4.5rem))] sm:w-[19.5rem]";
const CONTAINER_HEIGHT = "h-[29rem]";

/**
 * Project card on Aceternity's 3D Pin: on hover (or keyboard focus) the card tips back on a
 * tilted plane, a "View project" pin rises above it and violet rings pulse underneath.
 * Clicking opens the project's detail view.
 */
export function ProjectCard({ project, onOpen }: ProjectCardProps) {
    if (!project.title) {
        // still loading from the API
        return (
            <div className={`flex items-center justify-center ${CONTAINER_HEIGHT}`} aria-hidden="true">
                <div className="overflow-hidden rounded-token-lg border border-line-subtle bg-surface p-4">
                    <div className={`relative h-[180px] overflow-hidden rounded-token-md ${CONTENT_WIDTH}`}>
                        <ImagePlaceholder />
                    </div>
                    <div className="mt-5 space-y-3">
                        <div className="h-5 w-3/4 animate-pulse rounded-full bg-overlay" />
                        <div className="h-3.5 w-full animate-pulse rounded-full bg-overlay" />
                        <div className="h-3.5 w-5/6 animate-pulse rounded-full bg-overlay" />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <PinContainer
            title="View project"
            ariaLabel={`${project.title} — view project`}
            containerClassName={CONTAINER_HEIGHT}
            className={CONTENT_WIDTH}
            onClick={(event) => onOpen(project, event.currentTarget)}
        >
            <ProjectImage
                src={project.images[0]}
                alt={`${project.title} screenshot`}
                className="h-[180px] w-full rounded-token-md border border-line-subtle"
            />
            <h3 className="mt-5 line-clamp-1 text-heading-s text-fg">{project.title}</h3>
            <p className="mt-2 line-clamp-3 text-body-s text-fg-muted">{project.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
                {project.techStack.slice(0, 3).map((tech) => (
                    <Tag key={tech}>{tech}</Tag>
                ))}
            </div>
        </PinContainer>
    );
}
