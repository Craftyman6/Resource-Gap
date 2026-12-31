import { Fragment, useState } from "react";

function ResourceFormCheckbox({ name, question, options, singletonName, required }) {
  const [otherSelected, setOtherSelected] = useState(false);
  const checkboxOptions = [...options.filter((option) => option !== "Other"), "Other"];

  const updateGroupValidity = (checkbox) => {
    const group = checkbox.closest("[data-resource-form-checkbox]");
    const firstCheckbox = group?.querySelector('input[type="checkbox"]');
    if (!firstCheckbox) {
      return;
    }

    const hasCheckedOption =
      group.querySelector('input[type="checkbox"]:checked') !== null;
    firstCheckbox.setCustomValidity(
      required && !hasCheckedOption ? "Select at least one option." : ""
    );
  };

  return (
    <div
    className="resource-form-checkbox"
    data-resource-form-checkbox={name}>
      <p>
        {question}
        {required && <span className="required-asterisk" aria-hidden="true"> *</span>}
      </p>
      {checkboxOptions.map((option, index) => {
        const id = name + "-" + option;
        return (
          <Fragment key={id}>
            <div className="checkbox-option">
              <input
              id={id}
              name={name}
              value={option}
              type="checkbox"
              ref={
                index === 0
                  ? (checkbox) => checkbox && updateGroupValidity(checkbox)
                  : undefined
              }
                onChange={(event) => {
                  if (option === "Other") {
                    setOtherSelected(event.currentTarget.checked);
                  }
                  updateGroupValidity(event.currentTarget);
                }}/>
              <label
              htmlFor={id}>
                {option}
              </label>
              {option === "Other" && (
                <input
                id={name + "-other-input"}
                name={name + "-other"}
                type="text"
                placeholder={"Specific "+singletonName}
                aria-label={`Specify other option for ${question}`}
                data-resource-form-checkbox-other
                disabled={!otherSelected}
                required={otherSelected}/>
              )}
            </div>
          </Fragment>
        )
      })}
    </div>
  )
}

export default ResourceFormCheckbox;