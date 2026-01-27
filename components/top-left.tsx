const TopLeft = ({ id }: { id: string }) => {
  return (
    <div className="absolute top-16 right-0 left-0 z-[50] m-4 flex items-center gap-2 sm:top-0 sm:right-auto">
      <div className="flex flex-1 items-center rounded-full border bg-card/90 p-1 drop-shadow-xs backdrop-blur-sm px-4 font-semibold text-sm">
        本地项目
      </div>
    </div>
  );
};

export { TopLeft };
