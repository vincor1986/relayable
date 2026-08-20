const StepIndicator = ({ steps, current }) => (
  <ol className="mx-auto mt-8 mb-12 grid max-w-[800px] gap-2 grid-cols-4">
    {steps.map((step, index) => {
      const done = index < current;
      const active = index === current;

      return (
        <li key={step} data-testid={`package-step-${index}`}>
          <div
            className={`h-2 w-full rounded-md transition-colors duration-300 ${
              active ? "bg-navy" : done ? "bg-blue/60" : "bg-light-grey/60"
            }`}
          />
          <p
            className={`mt-2 text-xs ${
              active ? "font-bold text-navy" : "text-grey"
            }`}
          >
            <span className="font-bold">{index + 1}.</span>{" "}
            <span className="hidden md:inline">{step}</span>
          </p>
        </li>
      );
    })}
  </ol>
);

export default StepIndicator;
