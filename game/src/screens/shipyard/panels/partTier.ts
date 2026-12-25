import { tierPicker } from "../../controls/controls";
import type { Editor } from "../editor";
import { t } from "../../../text";

/** The tier of what is built next. */
export const partTier = (editor: Editor) => tierPicker((tier) => t("Tier {tier} ({tier})", { tier }), () => editor.tier, (tier) => editor.setTier(tier));
