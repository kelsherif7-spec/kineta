import { RscEntryLexicalCell as RscEntryLexicalCell_44fe37237e0ebf4470c9990d8cb7b07e } from '@payloadcms/richtext-lexical/rsc'
import { RscEntryLexicalField as RscEntryLexicalField_44fe37237e0ebf4470c9990d8cb7b07e } from '@payloadcms/richtext-lexical/rsc'
import { LexicalDiffComponent as LexicalDiffComponent_44fe37237e0ebf4470c9990d8cb7b07e } from '@payloadcms/richtext-lexical/rsc'
import { BlocksFeatureClient as BlocksFeatureClient_e70f5e05f09f93e00b997edb1ef0c864 } from '@payloadcms/richtext-lexical/client'
import { InlineToolbarFeatureClient as InlineToolbarFeatureClient_e70f5e05f09f93e00b997edb1ef0c864 } from '@payloadcms/richtext-lexical/client'
import { FixedToolbarFeatureClient as FixedToolbarFeatureClient_e70f5e05f09f93e00b997edb1ef0c864 } from '@payloadcms/richtext-lexical/client'
import { UploadFeatureClient as UploadFeatureClient_e70f5e05f09f93e00b997edb1ef0c864 } from '@payloadcms/richtext-lexical/client'
import { LinkFeatureClient as LinkFeatureClient_e70f5e05f09f93e00b997edb1ef0c864 } from '@payloadcms/richtext-lexical/client'
import { HorizontalRuleFeatureClient as HorizontalRuleFeatureClient_e70f5e05f09f93e00b997edb1ef0c864 } from '@payloadcms/richtext-lexical/client'
import { BlockquoteFeatureClient as BlockquoteFeatureClient_e70f5e05f09f93e00b997edb1ef0c864 } from '@payloadcms/richtext-lexical/client'
import { OrderedListFeatureClient as OrderedListFeatureClient_e70f5e05f09f93e00b997edb1ef0c864 } from '@payloadcms/richtext-lexical/client'
import { UnorderedListFeatureClient as UnorderedListFeatureClient_e70f5e05f09f93e00b997edb1ef0c864 } from '@payloadcms/richtext-lexical/client'
import { BoldFeatureClient as BoldFeatureClient_e70f5e05f09f93e00b997edb1ef0c864 } from '@payloadcms/richtext-lexical/client'
import { ItalicFeatureClient as ItalicFeatureClient_e70f5e05f09f93e00b997edb1ef0c864 } from '@payloadcms/richtext-lexical/client'
import { HeadingFeatureClient as HeadingFeatureClient_e70f5e05f09f93e00b997edb1ef0c864 } from '@payloadcms/richtext-lexical/client'
import { ParagraphFeatureClient as ParagraphFeatureClient_e70f5e05f09f93e00b997edb1ef0c864 } from '@payloadcms/richtext-lexical/client'
import { VariantRowLabel as VariantRowLabel_f2e0186a1e5214d5a008355b5b71717b } from '@/components/admin/VariantRowLabel'
import { SocialFeedNotice as SocialFeedNotice_30519883382d69f458bbef62e4f75aa3 } from '@/components/admin/Notices'
import { StoreLocatorNotice as StoreLocatorNotice_30519883382d69f458bbef62e4f75aa3 } from '@/components/admin/Notices'
import { CustomHtmlNotice as CustomHtmlNotice_30519883382d69f458bbef62e4f75aa3 } from '@/components/admin/Notices'
import { FormFieldRowLabel as FormFieldRowLabel_602181e9d445b98d48bce238807017cb } from '@/components/admin/RowLabels'
import { TrackingIdField as TrackingIdField_b5b4dcae59b26c3d5fc3a5e05090ee8e } from '@/components/admin/TrackingIdField'
import { ContrastReport as ContrastReport_f307ad5e737da41d51163390747620fd } from '@/components/admin/ContrastReport'
import { NavRowLabel as NavRowLabel_602181e9d445b98d48bce238807017cb } from '@/components/admin/RowLabels'
import { ConsentLegalNotice as ConsentLegalNotice_30519883382d69f458bbef62e4f75aa3 } from '@/components/admin/Notices'
import { DashboardWelcome as DashboardWelcome_b81acdec2f847f3a2418fa446f7762ad } from '@/components/admin/DashboardWelcome'
import { S3ClientUploadHandler as S3ClientUploadHandler_f97aa6c64367fa259c5bc0567239ef24 } from '@payloadcms/storage-s3/client'
import { CollectionCards as CollectionCards_f9c02e79a4aed9a3924487c0cd4cafb1 } from '@payloadcms/next/rsc'

/** @type import('payload').ImportMap */
export const importMap = {
  "@payloadcms/richtext-lexical/rsc#RscEntryLexicalCell": RscEntryLexicalCell_44fe37237e0ebf4470c9990d8cb7b07e,
  "@payloadcms/richtext-lexical/rsc#RscEntryLexicalField": RscEntryLexicalField_44fe37237e0ebf4470c9990d8cb7b07e,
  "@payloadcms/richtext-lexical/rsc#LexicalDiffComponent": LexicalDiffComponent_44fe37237e0ebf4470c9990d8cb7b07e,
  "@payloadcms/richtext-lexical/client#BlocksFeatureClient": BlocksFeatureClient_e70f5e05f09f93e00b997edb1ef0c864,
  "@payloadcms/richtext-lexical/client#InlineToolbarFeatureClient": InlineToolbarFeatureClient_e70f5e05f09f93e00b997edb1ef0c864,
  "@payloadcms/richtext-lexical/client#FixedToolbarFeatureClient": FixedToolbarFeatureClient_e70f5e05f09f93e00b997edb1ef0c864,
  "@payloadcms/richtext-lexical/client#UploadFeatureClient": UploadFeatureClient_e70f5e05f09f93e00b997edb1ef0c864,
  "@payloadcms/richtext-lexical/client#LinkFeatureClient": LinkFeatureClient_e70f5e05f09f93e00b997edb1ef0c864,
  "@payloadcms/richtext-lexical/client#HorizontalRuleFeatureClient": HorizontalRuleFeatureClient_e70f5e05f09f93e00b997edb1ef0c864,
  "@payloadcms/richtext-lexical/client#BlockquoteFeatureClient": BlockquoteFeatureClient_e70f5e05f09f93e00b997edb1ef0c864,
  "@payloadcms/richtext-lexical/client#OrderedListFeatureClient": OrderedListFeatureClient_e70f5e05f09f93e00b997edb1ef0c864,
  "@payloadcms/richtext-lexical/client#UnorderedListFeatureClient": UnorderedListFeatureClient_e70f5e05f09f93e00b997edb1ef0c864,
  "@payloadcms/richtext-lexical/client#BoldFeatureClient": BoldFeatureClient_e70f5e05f09f93e00b997edb1ef0c864,
  "@payloadcms/richtext-lexical/client#ItalicFeatureClient": ItalicFeatureClient_e70f5e05f09f93e00b997edb1ef0c864,
  "@payloadcms/richtext-lexical/client#HeadingFeatureClient": HeadingFeatureClient_e70f5e05f09f93e00b997edb1ef0c864,
  "@payloadcms/richtext-lexical/client#ParagraphFeatureClient": ParagraphFeatureClient_e70f5e05f09f93e00b997edb1ef0c864,
  "@/components/admin/VariantRowLabel#VariantRowLabel": VariantRowLabel_f2e0186a1e5214d5a008355b5b71717b,
  "@/components/admin/Notices#SocialFeedNotice": SocialFeedNotice_30519883382d69f458bbef62e4f75aa3,
  "@/components/admin/Notices#StoreLocatorNotice": StoreLocatorNotice_30519883382d69f458bbef62e4f75aa3,
  "@/components/admin/Notices#CustomHtmlNotice": CustomHtmlNotice_30519883382d69f458bbef62e4f75aa3,
  "@/components/admin/RowLabels#FormFieldRowLabel": FormFieldRowLabel_602181e9d445b98d48bce238807017cb,
  "@/components/admin/TrackingIdField#TrackingIdField": TrackingIdField_b5b4dcae59b26c3d5fc3a5e05090ee8e,
  "@/components/admin/ContrastReport#ContrastReport": ContrastReport_f307ad5e737da41d51163390747620fd,
  "@/components/admin/RowLabels#NavRowLabel": NavRowLabel_602181e9d445b98d48bce238807017cb,
  "@/components/admin/Notices#ConsentLegalNotice": ConsentLegalNotice_30519883382d69f458bbef62e4f75aa3,
  "@/components/admin/DashboardWelcome#DashboardWelcome": DashboardWelcome_b81acdec2f847f3a2418fa446f7762ad,
  "@payloadcms/storage-s3/client#S3ClientUploadHandler": S3ClientUploadHandler_f97aa6c64367fa259c5bc0567239ef24,
  "@payloadcms/next/rsc#CollectionCards": CollectionCards_f9c02e79a4aed9a3924487c0cd4cafb1
}
