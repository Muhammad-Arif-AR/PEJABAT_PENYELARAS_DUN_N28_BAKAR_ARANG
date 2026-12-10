// The one import screens use. With Supabase keys set, the real layer is used;
// without them the app runs in demo mode on the in-memory fake.
import * as fake from "./fake.ts";
import * as real from "./supabase.ts";
import { supabaseOn } from "../env.ts";

const impl: typeof fake = supabaseOn ? (real as unknown as typeof fake) : fake;

export const getWorkspace = () => impl.getWorkspace();
export const getCreditBalance = () => impl.getCreditBalance();
export const listProjects = () => impl.listProjects();
export const getProject = (id: string) => impl.getProject(id);
export const createProject: typeof fake.createProject = (input) => impl.createProject(input);
export const cancelProject = (id: string) => impl.cancelProject(id);
export const listClips = (projectId: string) => impl.listClips(projectId);
export const getClip = (projectId: string, clipId: string) => impl.getClip(projectId, clipId);
export const getTranscript = (projectId: string) => impl.getTranscript(projectId);
export const requestExport: typeof fake.requestExport = (...a) => impl.requestExport(...a);
export const getExport = (id: string) => impl.getExport(id);
export const updateWorkspaceSettings: typeof fake.updateWorkspaceSettings = (v) => impl.updateWorkspaceSettings(v);
export const listVocabulary = () => impl.listVocabulary();
export const addVocabulary = (term: string, soundsLike: string[]) => impl.addVocabulary(term, soundsLike);
export const deleteVocabulary = (id: string) => impl.deleteVocabulary(id);
export const updateClip: typeof fake.updateClip = (...a) => impl.updateClip(...a);
export const setSharing = (projectId: string, on: boolean) => impl.setSharing(projectId, on);
export const getSharedProject = (slug: string) => impl.getSharedProject(slug);
export const getBrand = () => impl.getBrand();
export const saveBrand: typeof fake.saveBrand = (v) => impl.saveBrand(v);
export const setBrandBumper: typeof fake.setBrandBumper = (k, key) => impl.setBrandBumper(k, key);
export const listMyPayments = () => impl.listMyPayments();
export const getMyPayment = (id: string) => impl.getMyPayment(id);
export const createManualPayment = (item: string) => impl.createManualPayment(item);
export const claimManualPayment = (id: string, payerRef: string) => impl.claimManualPayment(id, payerRef);
export const cancelManualPayment = (id: string) => impl.cancelManualPayment(id);
export const listPaymentsForAdmin = () => impl.listPaymentsForAdmin();
export const decidePayment: typeof fake.decidePayment = (...a) => impl.decidePayment(...a);
export const isDemo = impl.isDemo;
export * from "./types.ts";
