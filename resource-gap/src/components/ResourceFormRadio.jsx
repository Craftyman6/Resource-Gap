import { Fragment } from "react";

function ResourceFormRadio({ name, question, options, singletoneName, required }) {

  const updateGroupValidity = (radio) => {
    const group = radio.closest("[data-resource-form-radio]");
    const firstRadio = group?.querySelector('input[type="radio"]');
    if (!firstRadio) {
      return;
    }

    const hasCheckedOption =
      group.querySelector('input[type="radio"]:checked') !== null;
    firstRadio.setCustomValidity(
      required && !hasCheckedOption ? "Select a "+singletoneName+"." : ""
    );
  };

  return (
    <div
    className="resource-form-radio"
    data-resource-form-radio={name}>
      <p>
        {question}
        {required && <span className="required-asterisk" aria-hidden="true"> *</span>}
      </p>
      {options.map((option, index) => {
        const id = name + "-" + option;
        return (
          <Fragment key={id}>
            <div className="radio-option">
              <input
              id={id}
              name={name}
              value={option}
              type="radio"
              ref={
                index === 0
                  ? (radio) => radio && updateGroupValidity(radio)
                  : undefined
              }
              onChange={(event) => {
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

export default ResourceFormRadio;