import { Headphones, Shield, Truck } from "lucide-react"
import React from "react"

const Features = () => {
    return (
        <section className="py-12 bg-muted/50">
            <div className="max-w-7xl mx-auto px-4">
                <div className="grid md:grid-cols-3 gap-8">
                    <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 text-white rounded-full flex items-center justify-center">
                            <Truck className="w-6 h-6 text-blue-500" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold">Fast Shipping</h3>
                            <p className="text-muted-foreground">
                                Get your products delivered quickly and safely.
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                            <Shield className="w-6 h-6 text-green-500" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold">Secure Payment</h3>
                            <p className="text-muted-foreground">
                                Your payment information is always protected.
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                            <Headphones className="w-6 h-6 text-purple-500" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold">24/7 Support</h3>
                            <p className="text-muted-foreground">
                                Our support team is available around the clock.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default Features