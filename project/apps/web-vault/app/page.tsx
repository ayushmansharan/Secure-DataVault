import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Shield, Lock, Eye, FileText, Users, Zap } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative px-6 py-24 sm:py-32 lg:px-8">
        <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80">
          <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" />
        </div>
        
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-8 flex justify-center">
            <div className="relative rounded-full px-3 py-1 text-sm leading-6 text-gray-600 ring-1 ring-gray-900/10 hover:ring-gray-900/20 dark:text-gray-300 dark:ring-gray-100/10 dark:hover:ring-gray-100/20">
              GDPR & DPDP Compliant Data Platform{' '}
              <Link href="/auth/signin" className="font-semibold text-blue-600 dark:text-blue-400">
                <span className="absolute inset-0" aria-hidden="true" />
                Get Started <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>
          
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-6xl">
            Your Data, Your <span className="text-blue-600">Control</span>
          </h1>
          
          <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-300">
            Secure, transparent, and compliant personal data management. 
            Built for billions of users with enterprise-grade security and privacy controls.
          </p>
          
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Button asChild size="lg">
              <Link href="/auth/signin">Access Your Vault</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/docs">
                View Documentation <span aria-hidden="true">→</span>
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
              Enterprise Privacy Platform
            </h2>
            <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-300">
              Built with security-first architecture to handle billions of users while maintaining complete data sovereignty.
            </p>
          </div>
          
          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
            <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
              <div className="flex flex-col">
                <Card>
                  <CardHeader>
                    <dt className="flex items-center gap-x-3 text-base font-semibold leading-7">
                      <Shield className="h-5 w-5 flex-none text-blue-600" />
                      <CardTitle>Zero-Trust Security</CardTitle>
                    </dt>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="mt-1 text-base leading-7">
                      End-to-end encryption with AWS KMS, envelope encryption per user, 
                      and immutable audit trails for complete data protection.
                    </CardDescription>
                  </CardContent>
                </Card>
              </div>

              <div className="flex flex-col">
                <Card>
                  <CardHeader>
                    <dt className="flex items-center gap-x-3 text-base font-semibold leading-7">
                      <FileText className="h-5 w-5 flex-none text-blue-600" />
                      <CardTitle>Consent Management</CardTitle>
                    </dt>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="mt-1 text-base leading-7">
                      Granular consent controls with real-time revocation, 
                      automated consent receipts, and comprehensive audit logging.
                    </CardDescription>
                  </CardContent>
                </Card>
              </div>

              <div className="flex flex-col">
                <Card>
                  <CardHeader>
                    <dt className="flex items-center gap-x-3 text-base font-semibold leading-7">
                      <Eye className="h-5 w-5 flex-none text-blue-600" />
                      <CardTitle>Data Transparency</CardTitle>
                    </dt>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="mt-1 text-base leading-7">
                      Complete visibility into data usage with real-time access monitoring, 
                      automated data classification, and user-controlled sharing.
                    </CardDescription>
                  </CardContent>
                </Card>
              </div>

              <div className="flex flex-col">
                <Card>
                  <CardHeader>
                    <dt className="flex items-center gap-x-3 text-base font-semibold leading-7">
                      <Lock className="h-5 w-5 flex-none text-blue-600" />
                      <CardTitle>Compliance Built-In</CardTitle>
                    </dt>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="mt-1 text-base leading-7">
                      Native GDPR, DPDP, and CCPA support with automated data retention, 
                      right to erasure, and regulatory reporting capabilities.
                    </CardDescription>
                  </CardContent>
                </Card>
              </div>

              <div className="flex flex-col">
                <Card>
                  <CardHeader>
                    <dt className="flex items-center gap-x-3 text-base font-semibold leading-7">
                      <Zap className="h-5 w-5 flex-none text-blue-600" />
                      <CardTitle>Hyperscale Ready</CardTitle>
                    </dt>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="mt-1 text-base leading-7">
                      Built on AWS with auto-scaling Kubernetes, Citus-sharded PostgreSQL, 
                      and event-driven microservices for global scale.
                    </CardDescription>
                  </CardContent>
                </Card>
              </div>

              <div className="flex flex-col">
                <Card>
                  <CardHeader>
                    <dt className="flex items-center gap-x-3 text-base font-semibold leading-7">
                      <Users className="h-5 w-5 flex-none text-blue-600" />
                      <CardTitle>Developer-First SDK</CardTitle>
                    </dt>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="mt-1 text-base leading-7">
                      Auto-generated TypeScript and Python SDKs with OpenAPI specs, 
                      comprehensive documentation, and production-ready examples.
                    </CardDescription>
                  </CardContent>
                </Card>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative isolate px-6 py-24 sm:py-32 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
            Ready to take control of your data?
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-gray-600 dark:text-gray-300">
            Join thousands of users who trust DataTrust Vault with their most sensitive information.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Button size="lg" asChild>
              <Link href="/auth/signin">Start Free Trial</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/contact">Contact Sales</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}