import { VisionBoardEditor } from "@/components/vision-board/vision-board-editor";

export default async function PreviewPage({ searchParams }: { searchParams: Promise<{ id?: string; export?: string }> }) {
  const params = await searchParams;
  return <VisionBoardEditor boardId={params.id || ""} requestedExport={params.export} />;
}
