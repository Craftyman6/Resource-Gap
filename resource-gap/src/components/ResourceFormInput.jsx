function ResourceFormInput({ name, question, required }) {
  return (
    <>
      <label htmlFor={name+"-input"}>{question}</label>
      <input
        id={name+"-input"}
        name={name}
        type="text"
        required={required}
      />
    </>
  )
}

export default ResourceFormInput;