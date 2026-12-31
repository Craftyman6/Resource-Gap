function ResourceFormInput({ name, question, required }) {
  return (
    <div className="resource-text-input">
      <label htmlFor={name+"-input"}>
        {question}
        {required && <span className="required-asterisk" aria-hidden="true"> *</span>}
      </label>
      <input
        id={name+"-input"}
        name={name}
        type="text"
        required={required}
      />
    </div>
  )
}

export default ResourceFormInput;