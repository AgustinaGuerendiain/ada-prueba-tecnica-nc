import { SECTION_OPTIONS } from "../constants/issues";

export function getSectionLabel(section) {
  return (
    SECTION_OPTIONS.find((option) => option.value === section)?.label ?? section
  );
}
