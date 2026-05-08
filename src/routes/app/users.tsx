import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
	type ColumnDef,
	type RowSelectionState,
	flexRender,
	getCoreRowModel,
	useReactTable,
} from "@tanstack/react-table";
import type React from "react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { CardFrame } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Spinner } from "@/components/ui/spinner";
import {
	Table,
	TableBody,
	TableCell,
	TableFooter,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { client } from "@/lib/http";

export const Route = createFileRoute("/app/users")({
	staticData: {
		title: "Users",
	},
	component: RouteComponent,
});

function RouteComponent() {
	return <UsersTable />;
}

type User = {
	id: string;
	name: string;
	email: string;
	role: string;
	is_active: boolean;
	created_at: string;
	updated_at: string;
};

const dateFormatter = new Intl.DateTimeFormat("en-US", {
	dateStyle: "medium",
	timeStyle: "short",
});

const getColumns = (): ColumnDef<User>[] => [
	{
		cell: ({ row }) => {
			const toggleHandler = row.getToggleSelectedHandler();
			return (
				<Checkbox
					aria-label="Select row"
					checked={row.getIsSelected()}
					disabled={!row.getCanSelect()}
					onCheckedChange={(value) => {
						// Create a synthetic event for the handler
						const syntheticEvent = {
							target: { checked: !!value },
						} as unknown as React.ChangeEvent<HTMLInputElement>;
						toggleHandler(syntheticEvent);
					}}
				/>
			);
		},
		enableSorting: false,
		header: ({ table }) => {
			const isAllSelected = table.getIsAllPageRowsSelected();
			const isSomeSelected = table.getIsSomePageRowsSelected();
			const toggleHandler = table.getToggleAllPageRowsSelectedHandler();
			return (
				<Checkbox
					aria-label="Select all"
					checked={isAllSelected}
					indeterminate={isSomeSelected && !isAllSelected}
					onCheckedChange={(value) => {
						// Create a synthetic event for the handler
						const syntheticEvent = {
							target: { checked: !!value },
						} as unknown as React.ChangeEvent<HTMLInputElement>;
						toggleHandler(syntheticEvent);
					}}
				/>
			);
		},
		id: "select",
	},
	{
		accessorKey: "name",
		cell: ({ row }) => <div className="font-medium">{row.getValue("name")}</div>,
		header: "Name",
	},
	{
		accessorKey: "email",
		header: "Email",
	},
	{
		accessorKey: "role",
		cell: ({ row }) => {
			return (
				<Badge variant="outline">
					{String(row.getValue("role")).toUpperCase()}
				</Badge>
			);
		},
		header: "Role",
	},
	{
		accessorKey: "is_active",
		cell: ({ row }) => {
			const isActive = row.getValue("is_active") as boolean;
			return (
				<Badge variant="outline">
					<span
						aria-hidden="true"
						className={`size-1.5 rounded-full ${isActive ? "bg-emerald-500" : "bg-muted-foreground/64"}`}
					/>
					{isActive ? "Active" : "Inactive"}
				</Badge>
			);
		},
		header: "Status",
	},
	{
		accessorKey: "created_at",
		cell: ({ row }) => {
			const value = row.getValue("created_at");
			const date = value ? new Date(String(value)) : null;
			if (!date || Number.isNaN(date.getTime())) return "N/A";
			return dateFormatter.format(date);
		},
		header: "Created At",
	},
];

export default function UsersTable() {
	const { data, error, isError, isLoading } = useQuery({
		queryKey: ["users"],
		queryFn: async () => {
			const result = await client.get<User[]>("/api/users");
			return result.data ?? [];
		},
	});
	const tableData = data ?? [];
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
	const columns = useMemo(() => getColumns(), []);
	const table = useReactTable({
		columns,
		data: tableData,
		enableRowSelection: true,
		getCoreRowModel: getCoreRowModel(),
		onRowSelectionChange: setRowSelection,
		state: {
			rowSelection,
		},
	});

	if (isLoading) {
		return (
			<CardFrame className="w-full p-6">
				<div className="flex items-center justify-center gap-2 text-muted-foreground">
					<Spinner className="size-4" />
					<span>Loading users...</span>
				</div>
			</CardFrame>
		);
	}

	if (isError) {
		return (
			<CardFrame className="w-full p-6">
				<p className="text-destructive text-sm">
					Failed to load users: {error instanceof Error ? error.message : "Unknown error"}
				</p>
			</CardFrame>
		);
	}

	const activeUsers = tableData.filter((user) => user.is_active).length;

	return (
		<CardFrame className="w-full">
			<Table>
				<TableHeader>
					{table.getHeaderGroups().map((headerGroup) => (
						<TableRow key={headerGroup.id}>
							{headerGroup.headers.map((header) => {
								return (
									<TableHead key={header.id}>
										{header.isPlaceholder
											? null
											: flexRender(
													header.column.columnDef.header,
													header.getContext(),
												)}
									</TableHead>
								);
							})}
						</TableRow>
					))}
				</TableHeader>
				<TableBody>
					{table.getRowModel().rows?.length ? (
						table.getRowModel().rows.map((row) => (
							<TableRow
								data-state={row.getIsSelected() && "selected"}
								key={row.id}
							>
								{row.getVisibleCells().map((cell) => (
									<TableCell key={cell.id}>
										{flexRender(cell.column.columnDef.cell, cell.getContext())}
									</TableCell>
								))}
							</TableRow>
						))
					) : (
						<TableRow>
							<TableCell className="h-24 text-center" colSpan={columns.length}>
								No results.
							</TableCell>
						</TableRow>
					)}
				</TableBody>
				<TableFooter>
					<TableRow>
						<TableCell colSpan={4}>Users: {tableData.length}</TableCell>
						<TableCell className="text-right">Active: {activeUsers}</TableCell>
					</TableRow>
				</TableFooter>
			</Table>
		</CardFrame>
	);
}
