export function Footer() {
  return (
    <footer className="border-t border-hairline px-margin-mobile py-space-md text-center md:px-margin">
      <p className="font-body-sm text-body-sm text-on-surface-variant">
        © {new Date().getFullYear()} CareerOS One. All rights reserved.
      </p>
      <p className="mt-1 font-label-sm text-label-sm text-on-surface-variant">
        A product of Satpro Technologies
      </p>
    </footer>
  );
}