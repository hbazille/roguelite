import { tierPicker } from "../../controls/controls";
import type { Editor } from "../editor";

/** The tier of what is built next. */
export const partTier = (editor: Editor) => tierPicker((tier) => `Tier ${tier} (${tier})`, () => editor.tier, (tier) => editor.setTier(tier));
