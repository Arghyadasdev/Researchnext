import { NextResponse } from "next/server";
import { oneRow, type ProjectRow } from "@/lib/db";
import { milestoneStatusLabel, projectStatusLabel } from "@/lib/format";
import { buildCalendar, type CalendarEvent } from "@/lib/ics";
import { getProjectMilestones } from "@/lib/queries";

export const dynamic = "force-dynamic";

/**
 * Private iCalendar feed for one project's client-visible milestones and target
 * completion date. Access uses the same unguessable tracking token as the
 * client portal; no other project data is exposed.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!token || token.length < 16) {
    return NextResponse.json({ ok: false, error: "Calendar not found." }, { status: 404 });
  }
  const project = oneRow<ProjectRow>("SELECT * FROM projects WHERE tracking_token = ?", token);
  if (!project) {
    return NextResponse.json({ ok: false, error: "Calendar not found." }, { status: 404 });
  }

  const list = getProjectMilestones(project.id).filter(
    (milestone) => milestone.client_visible === 1 && milestone.due_date !== "",
  );
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

  const events: CalendarEvent[] = list.map((milestone) => ({
    uid: `milestone-${milestone.id}-${project.code}@researchnest.co.in`,
    date: milestone.due_date,
    summary: `${project.code} · ${milestone.title}`,
    description: [
      `Project: ${project.title}`,
      `Milestone status: ${milestoneStatusLabel(milestone.status)}`,
      milestone.description || "",
      `Private portal: ${siteUrl}/track/${project.tracking_token}`,
    ]
      .filter(Boolean)
      .join("\n"),
  }));

  if (project.due_date) {
    events.push({
      uid: `project-${project.id}-${project.code}@researchnest.co.in`,
      date: project.due_date,
      summary: `${project.code} · Target completion — ${project.title}`,
      description: `Current project status: ${projectStatusLabel(project.status)}`,
    });
  }

  const ics = buildCalendar(`ResearchNest · ${project.code} · ${project.title}`, events);
  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="researchnest-${project.code}.ics"`,
      "Cache-Control": "no-store",
    },
  });
}
