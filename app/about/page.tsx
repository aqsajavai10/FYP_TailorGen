import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export default function AboutPage() {
  return (
    <div className="container mx-auto py-12 px-4">
      {/* Hero Section */}
      <section className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold mb-6">About TailorGen</h1>
        <div className="w-24 h-1 bg-amber-800 dark:bg-amber-600 mx-auto mb-8"></div>
        <p className="text-lg max-w-3xl mx-auto mb-8">
          TailorGen is a premium fashion and customization platform dedicated to helping you express your unique style.
          Founded in 2020, we've been on a mission to revolutionize the way people shop for and personalize their
          fashion items.
        </p>
        <div className="aspect-video max-w-4xl mx-auto bg-muted rounded-lg overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1521334884684-d80222895322"
            alt="TailorGen team"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Our Values */}
      <section className="mb-16">
        <h2 className="text-3xl font-bold text-center mb-12">Our Values</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-amber-800 dark:text-amber-400"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-2">Quality</h3>
                <p className="text-muted-foreground">
                  We believe in providing the highest quality products that stand the test of time. Every item is
                  carefully crafted with attention to detail.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-amber-800 dark:text-amber-400"
                  >
                    <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
                    <line x1="16" x2="2" y1="8" y2="22" />
                    <line x1="17.5" x2="9" y1="15" y2="15" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-2">Customization</h3>
                <p className="text-muted-foreground">
                  We empower you to express your individuality through personalized fashion. Our customization tools let
                  you create truly unique pieces.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-amber-800 dark:text-amber-400"
                  >
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-2">Sustainability</h3>
                <p className="text-muted-foreground">
                  We're committed to ethical practices and reducing our environmental footprint. We source materials
                  responsibly and minimize waste.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Our Team */}
      <section className="mb-16">
        <h2 className="text-3xl font-bold text-center mb-12">Meet Our Team</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              name: "Ali Shahzad",
              role: "DEV",
              image: "https://img.freepik.com/free-vector/hacker-operating-laptop-cartoon-icon-illustration-technology-icon-concept-isolated-flat-cartoon-style_138676-2387.jpg?t=st=1747370204~exp=1747373804~hmac=4610956611da70ea6b5b64551af1b93e158d4e7374454f08aff6287e07efe6d1&w=1380",
            },
            {
              name: "Aqsa Javaid",
              role: "DEV",
              image: "https://img.freepik.com/free-vector/hacker-operating-laptop-cartoon-icon-illustration-technology-icon-concept-isolated-flat-cartoon-style_138676-2387.jpg?t=st=1747370204~exp=1747373804~hmac=4610956611da70ea6b5b64551af1b93e158d4e7374454f08aff6287e07efe6d1&w=1380",
            },
            {
              name: "Eman Javaid",
              role: "DEV",
              image: "https://img.freepik.com/free-vector/hacker-operating-laptop-cartoon-icon-illustration-technology-icon-concept-isolated-flat-cartoon-style_138676-2387.jpg?t=st=1747370204~exp=1747373804~hmac=4610956611da70ea6b5b64551af1b93e158d4e7374454f08aff6287e07efe6d1&w=1380",
            },
          ].map((member, index) => (
            <div key={index} className="text-center">
              <div className="rounded-full overflow-hidden w-48 h-48 mx-auto mb-4">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="text-xl font-bold">{member.name}</h3>
              <p className="text-muted-foreground">{member.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Our Story */}
      <section className="mb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-6">Our Story</h2>
            <div className="w-24 h-1 bg-amber-800 dark:bg-amber-600 mb-6"></div>
            <div className="space-y-4">
              <p>
                TailorGen began with a simple idea: what if people could easily customize high-quality fashion items to
                match their unique style?
              </p>
              <p>
                Our founder, Sarah Johnson, was frustrated with the lack of personalization options in mainstream
                fashion. With a background in fashion design and technology, she assembled a team of like-minded
                innovators to create a platform that would revolutionize the industry.
              </p>
              <p>
                Since our launch in 2020, we've helped thousands of customers express their individuality through custom
                fashion. We've expanded our product range, improved our customization tools, and built a community of
                fashion enthusiasts who share our passion for self-expression.
              </p>
              <p>
                Today, TailorGen continues to push the boundaries of what's possible in fashion customization, always
                with our core values of quality, creativity, and sustainability at heart.
              </p>
            </div>
          </div>
          <div className="rounded-lg overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1609081254723-52cba1af0932"
              alt="Our journey"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="text-center bg-amber-50 dark:bg-amber-900/20 rounded-lg p-12">
        <h2 className="text-3xl font-bold mb-4">Join the TailorGen Community</h2>
        <p className="text-lg max-w-2xl mx-auto mb-8">
          Discover the perfect blend of style, quality, and personalization. Start your fashion journey with us today.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Button asChild size="lg" className="bg-amber-800 hover:bg-amber-900 text-white">
            <Link href="/products">Shop Now</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/customize">Start Customizing</Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
