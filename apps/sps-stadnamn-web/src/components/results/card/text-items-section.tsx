"use client";

import RegistrationNameDetails from "../registration-name-details";
import RegistrationTeam from "../registration-team";
import { useId, useState } from "react";
import { datasetTitles } from "@/config/metadata-config";
import { ExpandableContent } from "./expandable-content";
import Clickable from "@/components/ui/clickable/clickable";


export const TextItemsSection = ({ textItems, highlight, teamInHeader, namesInHeader }: { textItems: any[], highlight?: any, teamInHeader?: boolean, namesInHeader?: boolean }) => {
    const [showAll, setShowAll] = useState(false);
    const contentId = useId()

    if (!textItems || textItems.length === 0) return null;
    if (teamInHeader && (namesInHeader || !textItems.some(item => item.names)) && textItems.every(item => !item.text && !item.links?.length)) return null;

    const hasMultipleItems = textItems.length > 1;
    const highlightedFirstText =
        textItems[0]?.dataset === 'reg' ? undefined : typeof highlight === "string"
            ? highlight
            : highlight?.["content.html"]?.[0] || highlight?.["content.text"]?.[0] || highlight?.["content.note"]?.[0];
    const originalFirstText = typeof textItems[0]?.text === "string" ? textItems[0].text : "";
    const stripHtml = (value: string) => value.replace(/<[^>]*>/g, "");
    const hasHighlightPreview = Boolean(highlightedFirstText);
    const shouldShowAllForHighlight =
        hasHighlightPreview &&
        stripHtml(originalFirstText).length > stripHtml(highlightedFirstText).length;
    const hasHighlightedFirstText = Boolean(!showAll && highlightedFirstText);

    const firstVisibleItem =
        !showAll && highlightedFirstText
            ? { ...textItems[0], text: highlightedFirstText }
            : textItems[0];

    const visibleItems = showAll ? textItems : [firstVisibleItem];
    const hasShowAllControl = hasMultipleItems || shouldShowAllForHighlight;

    const handleShowAll = () => {
        setShowAll(true);
    };

    return (
        <>
            <div id={contentId} className="space-y-2">
                {visibleItems.map((textItem, index) => {
                    const isFirstItem = index === 0;
                    const shouldForceExpand = showAll ? true : undefined;
                    const showToggle = !hasShowAllControl;

                    const rawContent = typeof textItem.text === "string" ? textItem.text : "";
                    const plainText = textItem.dataset === 'reg'
                    const hasHtmlTags = !plainText && /<[^>]+>/.test(rawContent);
                    const text = hasHtmlTags ? rawContent.replace(/<\/?p>/g, "") : rawContent;


                    const rawLinks = textItem.links;
                    const links: string[] =
                        Array.isArray(rawLinks) ? rawLinks :
                            typeof rawLinks === "string" && rawLinks ? [rawLinks] : [];

                    const datasetLabel = datasetTitles[textItem.dataset] || textItem.dataset;
                    const leadingLabel = !plainText && hasMultipleItems && showAll ? datasetLabel : undefined;

                    return (
                        <div
                            className="px-3 max-w-[calc(100%-1rem)] [touch-action:pan-y] select-none [-webkit-user-select:none] [-webkit-touch-callout:none]"
                            key={textItem.uuid + 'text'}
                            id={`text-item-${textItem.uuid}`}
                        >
                            {plainText && !teamInHeader && (
                                <RegistrationTeam teamId={textItem.teamId} teamName={textItem.teamName} sprakradetSupportYears={textItem.sprakradetSupportYears} />
                            )}
                            {textItem.names && !namesInHeader && <RegistrationNameDetails names={textItem.names} showRecordedForm />}
                            <ExpandableContent
                                plainText={plainText}
                                text={text}
                                hasHtmlTags={hasHtmlTags}
                                links={links}
                                leadingLabel={leadingLabel}
                                forceExpanded={shouldForceExpand}
                                showToggle={showToggle}
                                isHighlight={hasHighlightedFirstText && isFirstItem}
                            />
                        </div>
                    );
                })}
            </div>
            {hasShowAllControl && (
                <Clickable
                    type="button"
                    className="mx-3 mb-3 flex items-center gap-1 text-neutral-900 text-sm"
                    aria-expanded={showAll}
                    aria-controls={contentId}
                    onClick={showAll ? () => {
                        setShowAll(false);
                    } : handleShowAll}
                >
                    {showAll ? (
                        <>Vis mindre</>
                    ) : hasMultipleItems ? (
                        <>Vis meir (+{textItems.length - 1})</>
                    ) : (
                        <>Vis meir</>
                    )}
                </Clickable>
            )}
        </>
    );
}

