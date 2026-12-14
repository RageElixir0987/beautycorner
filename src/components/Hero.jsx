import React from "react"
import { useNavigate } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import { Button } from "./ui/button"
import heroImg from "../assets/hero1.png"

const Hero = () => {
    const navigate = useNavigate()

    return (
        <section className="bg-gradient-to-r from-blue-900 to-purple-600 text-white py-10 sm:py-14 md:py-20 overflow-x-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                    <div className="text-center md:text-left">
                        <h1 className="text-3xl sm:text-4xl lg:text-6xl font-bold leading-tight mb-4">
                            Cosmetics at Unbeatable Prices
                        </h1>
                        <p className="text-base sm:text-lg md:text-xl mb-6 text-purple-100">
                            Discover the best cosmetics at unbeatable prices.
                        </p>
                        <div className="flex justify-center md:justify-start">
                            <Button
                                type="button"
                                onClick={() => navigate("/products")}
                                className="group bg-white text-blue-950 hover:bg-purple-50 font-semibold px-7 py-6 text-base rounded-full shadow-lg hover:shadow-xl transition-all duration-200 hover:-translate-y-0.5 inline-flex items-center gap-2 cursor-pointer"
                            >
                                <span>Shop Now</span>
                                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                            </Button>
                        </div>
                    </div>

                    <div className="relative flex justify-center">
                        <img
                            src={heroImg}
                            alt="Hero Image"
                            className="w-full max-w-[260px] sm:max-w-[360px] md:max-w-[480px] h-auto rounded-lg object-contain"
                        />
                    </div>
                </div>
            </div>
        </section>
    )
}

export default Hero
