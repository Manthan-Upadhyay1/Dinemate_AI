import { AMBIENCE_OPTIONS, BUDGET_OPTIONS, CUISINE_OPTIONS, DIETARY_OPTIONS, GROUP_SIZE_OPTIONS } from "../../data/options";
import RadioGroup from "../ui/RadioGroup";
import SelectField from "../ui/SelectField";

/**
 * The preference inputs shared by the profile form and the restaurant search:
 * three dropdowns and two segmented controls.
 * `idPrefix` keeps ids unique when both forms are on the page at once.
 */
export default function PreferenceFields({ values, onChange, errors = {}, idPrefix = "" }) {
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Cuisine" name="cuisine" id={`${idPrefix}cuisine`} value={values.cuisine} onChange={onChange} options={CUISINE_OPTIONS} />
        <SelectField label="Budget" name="budget" id={`${idPrefix}budget`} value={values.budget} onChange={onChange} options={BUDGET_OPTIONS} />
        <SelectField
          label="Diet"
          name="dietary"
          id={`${idPrefix}dietary`}
          value={values.dietary}
          onChange={onChange}
          options={DIETARY_OPTIONS}
          className="sm:col-span-2"
        />
      </div>

      <RadioGroup
        legend="Group size"
        name={`${idPrefix}groupSize`}
        options={GROUP_SIZE_OPTIONS}
        value={values.groupSize}
        onChange={(e) => onChange({ target: { name: "groupSize", value: e.target.value } })}
        error={errors.groupSize}
        columns="grid-cols-4"
      />

      <RadioGroup
        legend="Ambience"
        name={`${idPrefix}ambience`}
        options={AMBIENCE_OPTIONS}
        value={values.ambience}
        onChange={(e) => onChange({ target: { name: "ambience", value: e.target.value } })}
      />
    </div>
  );
}
