import React from 'react';
import { motion } from 'framer-motion';
import { log } from '../content/portfolio';

/**
 * The narrative is a real chronology, so it is set as a log: fixed-width
 * timestamps in the left column, entries aligned against them.
 */
export default function About() {
    return (
        <section id="about" className="border-t border-rule py-20 md:py-24">
            <div className="term">
                <motion.p
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ duration: 0.45 }}
                    viewport={{ once: true, margin: '-80px' }}
                    className="cmd"
                >
                    cat ./tentang.log
                </motion.p>

                <div className="mt-10 max-w-[80ch]">
                    {log.map((entry, i) => (
                        <motion.article
                            key={entry.stamp}
                            initial={{ opacity: 0, y: 10 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: i * 0.06 }}
                            viewport={{ once: true, margin: '-60px' }}
                            className="grid gap-x-6 gap-y-2 border-b border-rule py-7 sm:grid-cols-[9rem_1fr]"
                        >
                            <div className="flex gap-3 sm:block">
                                <span className="tnum text-amber">{entry.stamp}</span>
                                <span className="text-dim sm:mt-0.5 sm:block">[{entry.tag}]</span>
                            </div>
                            <div>
                                <h3 className="font-medium text-bright">{entry.heading}</h3>
                                <p className="mt-2 text-body">{entry.body}</p>
                            </div>
                        </motion.article>
                    ))}
                </div>
            </div>
        </section>
    );
}
