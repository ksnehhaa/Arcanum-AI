const Navbar = () => {
  return (
    <header
      className="
        w-full
        flex
        items-center
        justify-between
        py-4
      "
    >
      <div>
        <h2 className="text-3xl font-semibold text-primary">
          Welcome Back, Sneha 👋
        </h2>

        <p className="text-textLight mt-1">
          Manage your architectural projects
        </p>
      </div>

      <button
        className="
          bg-primary
          text-white
          px-6
          py-3
          rounded-2xl
          hover:opacity-90
          transition
          font-medium
        "
      >
        + New Project
      </button>
    </header>
  );
};

export default Navbar;