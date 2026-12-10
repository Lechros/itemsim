<script lang="ts" generics="T extends string | number | undefined">
	import type { Snippet } from 'svelte';

	let {
		label,
		options,
		value,
		onchange,
		disabled = false,
		icon
	}: {
		label: string;
		options: readonly { value: T; label: string }[];
		value: T;
		onchange: (value: T) => void;
		disabled?: boolean;
		icon?: Snippet<[T]>;
	} = $props();

	const name = $props.id();
</script>

<fieldset
	{disabled}
	class="bg-muted @form-wide/enchant:flex-row flex max-w-full min-w-0 flex-col rounded-lg p-[3px]"
>
	<legend class="sr-only">{label}</legend>
	{#each options as option (option.value)}
		<label class="relative flex-auto">
			<input
				type="radio"
				{name}
				class="peer sr-only"
				checked={option.value === value}
				onchange={() => onchange(option.value)}
			/>
			<span
				class="text-foreground dark:text-muted-foreground peer-checked:bg-background dark:peer-checked:text-foreground peer-focus-visible:border-ring peer-focus-visible:ring-ring/50 peer-focus-visible:outline-ring dark:peer-checked:border-input dark:peer-checked:bg-input/30 @form-wide/enchant:justify-center flex h-7.5 items-center justify-start gap-1 rounded-md border border-transparent px-1.5 text-sm font-medium whitespace-nowrap transition-[color,box-shadow] peer-checked:shadow-sm peer-focus-visible:ring-[3px] peer-focus-visible:outline-1 peer-disabled:opacity-50"
			>
				{@render icon?.(option.value)}
				{option.label}
			</span>
		</label>
	{/each}
</fieldset>
