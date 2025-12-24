'use client'

import React from 'react'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/Button'
import { Shield } from 'lucide-react'

export function Navbar() {
    const { user, logout } = useAuth()

    return (
        <nav className="bg-slate-900/95 backdrop-blur-sm border-b border-slate-700/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link href="/" className="flex items-center space-x-2">
                            <Shield className="w-8 h-8 text-blue-400" />
                            <span className="text-xl font-semibold text-white">ApniSec</span>
                        </Link>
                    </div>

                    <div className="flex items-center space-x-6">
                        {user ? (
                            <>
                                <Link href="/dashboard">
                                    <span className="text-slate-300 hover:text-white transition-colors cursor-pointer">Dashboard</span>
                                </Link>
                                <Link href="/profile">
                                    <span className="text-slate-300 hover:text-white transition-colors cursor-pointer">Profile</span>
                                </Link>
                                <span className="text-slate-400 text-sm">Hello, {user.name}</span>
                                <button
                                    onClick={logout}
                                    className="text-slate-300 hover:text-white transition-colors"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link href="/login">
                                    <span className="text-slate-300 hover:text-white transition-colors cursor-pointer">Login</span>
                                </Link>
                                <Link href="/register">
                                    <Button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
                                        Get Started
                                    </Button>
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    )
}