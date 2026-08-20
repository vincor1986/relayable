import TickBox from "@/components/contribute/creator/Tick-box";

/*
 * The card shape of Guide-badge, but a toggle rather than a Link - picking a guide
 * for a package must not navigate away from the wizard. Deliberately shows only
 * the title and description.
 */
const SelectableGuideBadge = ({ guide, selected, onToggle }) => (
  <li
    className={`relative flex cursor-pointer gap-4 p-4 my-4 rounded-lg shadow transition-colors duration-300 ${
      selected ? "bg-blue/10" : "bg-white hover:bg-zinc-100"
    }`}
    onClick={() => onToggle(guide)}
    data-testid={`package-guide-${guide.slug}`}
  >
    {/* The whole row toggles, so stop the box's own click bubbling back into it */}
    <span onClick={(event) => event.stopPropagation()}>
      <TickBox
        checked={selected}
        toggle={() => onToggle(guide)}
        data_testid={`package-guide-${guide.slug}-checkbox`}
      />
    </span>
    <div>
      <h3 className="text-lg font-bold text-navy">{guide.title}</h3>
      <p className="text-sm text-gray-600">{guide.description}</p>
    </div>
  </li>
);

export default SelectableGuideBadge;
