/**
 * Contact form section.
 */
export default function Contact() {
  return (
    <section id="contact" className="contact hidden">
      <h1>Contact Me</h1>
      <form>
        <input type="text" placeholder="Your Name" required />
        <input type="email" placeholder="Email" required />
        <textarea rows="5" placeholder="Message" />
        <button type="submit">Send Message</button>
      </form>
    </section>
  );
}
