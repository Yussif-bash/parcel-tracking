type TripProgressProps = {
  status: "PLANNED" | "DEPARTED" | "ARRIVED" | "CANCELLED";
};

const steps = ["Loading", "On the road", "Arrived"];

export function TripProgress({ status }: TripProgressProps) {
  const currentStep =
    status === "PLANNED"
      ? 0
      : status === "DEPARTED"
        ? 1
        : status === "ARRIVED"
          ? 2
          : -1;

  if (status === "CANCELLED") {
    return (
      <p className="text-xs font-medium text-coral-600">
        This trip has been cancelled
      </p>
    );
  }

  return (
    <div className="relative grid grid-cols-3 pt-1">
      {/* Connecting line */}
      <div className="absolute left-[16.66%] right-[16.66%] top-[11px] h-0.5 bg-fog-200">
        <div
          className="h-full bg-ocean-600 transition-all"
          style={{ width: `${(currentStep / 2) * 100}%` }}
        />
      </div>

      {steps.map((step, index) => {
        const completed = index <= currentStep;

        return (
          <div
            key={step}
            className="relative z-10 flex flex-col items-center gap-2"
          >
            <div
              className={`flex size-5 items-center justify-center rounded-full border-2 ${
                completed
                  ? "border-ocean-700 bg-ocean-700"
                  : "border-fog-300 bg-white"
              }`}
            >
              {completed && <span className="size-1.5 rounded-full bg-white" />}
            </div>

            <span
              className={`text-center text-[10px] sm:text-xs ${
                completed ? "font-semibold text-ocean-800" : "text-fog-500"
              }`}
            >
              {step}
            </span>
          </div>
        );
      })}
    </div>
  );
}
